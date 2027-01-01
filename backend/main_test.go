package main

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strconv"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt"
	"github.com/google/uuid"
	"github.com/lovelymondayz/noidk/backend/config"
	"github.com/lovelymondayz/noidk/backend/db"
)

const testSecret = "test-secret"

// testApp needs a throwaway PostgreSQL: TEST_DB_PORT on 127.0.0.1, user postgres, password test, database noidk.
func testApp(t *testing.T) *gin.Engine {
	t.Helper()
	if os.Getenv("TEST_DB_PORT") == "" {
		t.Skip("TEST_DB_PORT not set")
	}
	db.Connect("postgres://postgres:test@127.0.0.1:" + os.Getenv("TEST_DB_PORT") + "/noidk?sslmode=disable")
	t.Cleanup(db.Close)
	schema, err := os.ReadFile("db/migrations/001_init.sql")
	if err != nil {
		t.Fatal(err)
	}
	if _, err := db.Pool.Exec(t.Context(), "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"+string(schema)); err != nil {
		t.Fatal(err)
	}
	gin.SetMode(gin.TestMode)
	return newRouter(&config.Config{JWTSecret: testSecret, CORSOrigin: "http://localhost"})
}

func call(r http.Handler, method, path, token string, body any) (int, string) {
	raw, _ := json.Marshal(body)
	req := httptest.NewRequest(method, path, bytes.NewReader(raw))
	req.Header.Set("Content-Type", "application/json")
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	return w.Code, w.Body.String()
}

func register(t *testing.T, r http.Handler, name string) (id, token string) {
	t.Helper()
	code, raw := call(r, "POST", "/api/auth/register", "", gin.H{"username": name, "email": name + "@example.com", "password": "secret-1"})
	var res struct {
		Data struct {
			User        struct{ ID string }
			AccessToken string
		}
	}
	if code != 201 || json.Unmarshal([]byte(raw), &res) != nil {
		t.Fatalf("register: %d %s", code, raw)
	}
	return res.Data.User.ID, res.Data.AccessToken
}

func count(t *testing.T, query string, args ...any) int {
	t.Helper()
	var n int
	if err := db.Pool.QueryRow(t.Context(), query, args...).Scan(&n); err != nil {
		t.Fatal(err)
	}
	return n
}

func restaurant(t *testing.T) string {
	t.Helper()
	var id string
	err := db.Pool.QueryRow(t.Context(), `INSERT INTO restaurants (name, address, latitude, longitude, cuisine, price_range)
		VALUES ('Warung', 'Jakarta', -6.2, 106.8, 'indonesian', 1) RETURNING id::text`).Scan(&id)
	if err != nil {
		t.Fatal(err)
	}
	return id
}

func TestOnlyValidTokensAreAccepted(t *testing.T) {
	r := testApp(t)
	id, good := register(t, r, "ana")
	sign := func(method jwt.SigningMethod, key any, claims jwt.MapClaims) string {
		s, err := jwt.NewWithClaims(method, claims).SignedString(key)
		if err != nil {
			t.Fatal(err)
		}
		return s
	}
	later := time.Now().Add(time.Hour).Unix()
	location := gin.H{"latitude": 1.5, "longitude": 2.5}
	for name, token := range map[string]string{
		"missing":      "",
		"garbage":      "anything",
		"wrong secret": sign(jwt.SigningMethodHS256, []byte("other"), jwt.MapClaims{"user_id": id, "exp": later}),
		"unsigned":     sign(jwt.SigningMethodNone, jwt.UnsafeAllowNoneSignatureType, jwt.MapClaims{"user_id": id, "exp": later}),
		"expired":      sign(jwt.SigningMethodHS256, []byte(testSecret), jwt.MapClaims{"user_id": id, "exp": time.Now().Add(-time.Minute).Unix()}),
		"old format":   sign(jwt.SigningMethodHS256, []byte(testSecret), jwt.MapClaims{"user_id": id, "exp": 900}),
		"no expiry":    sign(jwt.SigningMethodHS256, []byte(testSecret), jwt.MapClaims{"user_id": id}),
		"no user":      sign(jwt.SigningMethodHS256, []byte(testSecret), jwt.MapClaims{"user_id": "mock-id", "exp": later}),
	} {
		if code, _ := call(r, "POST", "/api/users/location", token, location); code != 401 {
			t.Errorf("%s token: got %d, want 401", name, code)
		}
	}
	if code, raw := call(r, "POST", "/api/users/location", good, location); code != 200 {
		t.Errorf("good token: got %d: %s", code, raw)
	}
	claims := jwt.MapClaims{}
	if _, _, err := new(jwt.Parser).ParseUnverified(good, claims); err != nil {
		t.Fatal(err)
	}
	if left := time.Until(time.Unix(int64(claims["exp"].(float64)), 0)); left < 6*24*time.Hour {
		t.Errorf("a new token lasts %v, want about 7 days", left)
	}
	if code, _ := call(r, "POST", "/api/auth/refresh", "", gin.H{"refreshToken": "x"}); code != 404 {
		t.Errorf("refresh: got %d, want 404", code)
	}
}

func TestActionsBelongToTheSignedInUser(t *testing.T) {
	r := testApp(t)
	ana, token := register(t, r, "ana")
	bob, _ := register(t, r, "bob")
	place := restaurant(t)

	for _, q := range []struct {
		path string
		body any
		want int
	}{
		{"/api/restaurants/" + place + "/visit", gin.H{"rating": 4, "wouldReturn": true}, 200},
		{"/api/posts", gin.H{"restaurantId": place, "content": "Good", "rating": 4}, 201},
		{"/api/users/location", gin.H{"latitude": 1.5, "longitude": 2.5}, 200},
	} {
		if code, raw := call(r, "POST", q.path, token, q.body); code != q.want {
			t.Errorf("%s: got %d, want %d: %s", q.path, code, q.want, raw)
		}
	}
	for _, table := range []string{"visits", "posts"} {
		if n := count(t, "SELECT COUNT(*) FROM "+table+" WHERE user_id = $1", ana); n != 1 {
			t.Errorf("%s of ana: %d, want 1", table, n)
		}
	}
	if n := count(t, "SELECT COUNT(*) FROM users WHERE latitude IS NOT NULL AND id = $1", ana); n != 1 {
		t.Error("the location of ana was not saved")
	}
	if n := count(t, "SELECT COUNT(*) FROM users WHERE latitude IS NOT NULL AND id = $1", bob); n != 0 {
		t.Error("the location of bob was changed")
	}

	var post string
	if err := db.Pool.QueryRow(t.Context(), "SELECT id::text FROM posts").Scan(&post); err != nil {
		t.Fatal(err)
	}
	if code, raw := call(r, "POST", "/api/posts/"+post+"/like", token, nil); code != 200 {
		t.Errorf("like: got %d: %s", code, raw)
	}
	if n := count(t, "SELECT COUNT(*) FROM votes WHERE user_id = $1", ana); n != 1 {
		t.Errorf("votes of ana: %d, want 1", n)
	}
	if code, _ := call(r, "POST", "/api/posts/"+post+"/comment", token, gin.H{"content": "x"}); code != 501 {
		t.Errorf("comment: got %d, want 501", code)
	}
}

func TestProfileHidesEmailAndBadIDsGive400(t *testing.T) {
	r := testApp(t)
	id, token := register(t, r, "ana")
	code, raw := call(r, "GET", "/api/users/"+id, "", nil)
	if code != 200 || !strings.Contains(raw, `"username":"ana"`) {
		t.Fatalf("profile: %d %s", code, raw)
	}
	if strings.Contains(raw, "example.com") {
		t.Error("the public profile contains the email")
	}
	for _, q := range []struct {
		method, path string
		body         any
	}{
		{"GET", "/api/users/x", nil},
		{"GET", "/api/users/x/visits", nil},
		{"GET", "/api/users/x/journey", nil},
		{"GET", "/api/restaurants/x", nil},
		{"GET", "/api/posts?userId=x", nil},
		{"GET", "/api/posts?restaurantId=x", nil},
		{"POST", "/api/restaurants/x/visit", gin.H{"rating": 4}},
		{"POST", "/api/posts", gin.H{"restaurantId": "x", "content": "Good"}},
		{"POST", "/api/posts/x/like", nil},
	} {
		if code, _ := call(r, q.method, q.path, token, q.body); code != 400 {
			t.Errorf("%s %s: got %d, want 400", q.method, q.path, code)
		}
	}
	if code, _ := call(r, "GET", "/api/users/"+uuid.NewString(), "", nil); code != 404 {
		t.Errorf("unknown user: got %d, want 404", code)
	}
}

func TestForwardedForCannotDodgeTheLoginLimit(t *testing.T) {
	r := testApp(t)
	login := func(remote, forwarded string) int {
		req := httptest.NewRequest("POST", "/api/auth/login", strings.NewReader("{}"))
		req.RemoteAddr = remote + ":1000"
		req.Header.Set("X-Forwarded-For", forwarded)
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		return w.Code
	}
	// 203.0.113.9 invents addresses, directly and through nginx, which appends the real one.
	for i := range 5 {
		if code := login("172.18.0.5", "198.51.100."+strconv.Itoa(i)+", 203.0.113.9"); code != 400 {
			t.Fatalf("attempt %d: got %d, want 400", i+1, code)
		}
	}
	if code := login("172.18.0.5", "198.51.100.99, 203.0.113.9"); code != 429 {
		t.Errorf("6th attempt through nginx: got %d, want 429", code)
	}
	if code := login("203.0.113.9", "198.51.100.98"); code != 429 {
		t.Errorf("6th attempt, direct: got %d, want 429", code)
	}
	if code := login("172.18.0.5", "203.0.113.10"); code != 400 {
		t.Errorf("another visitor: got %d, want 400", code)
	}
}
