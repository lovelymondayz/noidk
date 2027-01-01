package main

import (
	"context"
	"errors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"github.com/lovelymondayz/noidk/backend/config"
	"github.com/lovelymondayz/noidk/backend/db"
	"github.com/lovelymondayz/noidk/backend/handlers"
	"github.com/lovelymondayz/noidk/backend/middleware"
)

func main() {
	godotenv.Load()

	cfg := config.Load()
	db.Connect(cfg.DatabaseURL)
	defer db.Close()

	if cfg.JWTSecret == "" {
		log.Fatal("JWT_SECRET is not set: anybody could sign a token")
	}

	log.Printf("🚀 NoIDK backend starting on :%s", cfg.AppPort)
	runServer(&http.Server{Addr: ":" + cfg.AppPort, Handler: newRouter(cfg)})
}

// trustedProxies are the private networks nginx and the tunnel connect from. Only their
// X-Forwarded-For entries count, so a client cannot choose its own address and dodge the rate limits.
var trustedProxies = []string{"127.0.0.0/8", "::1/128", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16"}

func newRouter(cfg *config.Config) *gin.Engine {
	r := gin.Default()
	if err := r.SetTrustedProxies(trustedProxies); err != nil {
		log.Fatalf("trusted proxies: %v", err)
	}
	r.Use(middleware.CORS(cfg.CORSOrigin))
	r.Use(middleware.RateLimit(100, 1000))

	// Health
	r.GET("/api/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok", "app": "noidk"})
	})

	// Handlers
	authHandler := handlers.NewAuthHandler(cfg.JWTSecret, config.TokenTTL)
	restaurantHandler := handlers.NewRestaurantHandler()
	postHandler := handlers.NewPostHandler()
	rouletteHandler := handlers.NewRouletteHandler()
	userHandler := handlers.NewUserHandler()

	// Auth routes
	signedIn := middleware.AuthRequired(cfg.JWTSecret)
	authLimit := middleware.AuthRateLimit(5)
	r.POST("/api/auth/register", authLimit, authHandler.Register)
	r.POST("/api/auth/login", authLimit, authHandler.Login)
	r.POST("/api/auth/logout", authHandler.Logout)

	// Restaurant routes
	r.GET("/api/restaurants", restaurantHandler.List)
	r.GET("/api/restaurants/search", restaurantHandler.Search)
	r.POST("/api/restaurants", signedIn, restaurantHandler.Create)
	r.GET("/api/restaurants/:id", restaurantHandler.Get)
	r.POST("/api/restaurants/:id/visit", signedIn, restaurantHandler.MarkVisited)

	// Post routes
	r.GET("/api/posts", postHandler.List)
	r.POST("/api/posts", signedIn, postHandler.Create)
	r.POST("/api/posts/:id/like", signedIn, postHandler.Like)
	r.POST("/api/posts/:id/comment", signedIn, postHandler.Comment)

	// Roulette routes
	r.POST("/api/roulette/spin", rouletteHandler.Spin)
	r.POST("/api/roulette/dont-make-me-choose", rouletteHandler.DontMakeMeChoose)

	// User routes
	r.GET("/api/users/:id", userHandler.GetProfile)
	r.GET("/api/users/:id/visits", userHandler.GetVisits)
	r.GET("/api/users/:id/journey", userHandler.GetFoodJourney)
	r.POST("/api/users/location", signedIn, userHandler.UpdateLocation)

	// Search routes
	r.GET("/api/search", restaurantHandler.FullSearch)

	return r
}

// runServer serves until SIGINT/SIGTERM, then shuts down with a 10s timeout.
func runServer(srv *http.Server) {
	go func() {
		if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("server: %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Printf("server shutdown: %v", err)
	}
}
