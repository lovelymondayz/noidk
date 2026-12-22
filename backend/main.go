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

	r := gin.Default()
	r.Use(middleware.CORS(cfg.CORSOrigin))
	r.Use(middleware.RateLimit(100, 1000))

	// Health
	r.GET("/api/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok", "app": "noidk"})
	})

	// Handlers
	authHandler := handlers.NewAuthHandler(cfg.JWTSecret, cfg.JWTExpiry, cfg.RefreshExpiry)
	restaurantHandler := handlers.NewRestaurantHandler()
	postHandler := handlers.NewPostHandler()
	rouletteHandler := handlers.NewRouletteHandler()
	userHandler := handlers.NewUserHandler()

	// Auth routes
	authLimit := middleware.AuthRateLimit(5)
	r.POST("/api/auth/register", authLimit, authHandler.Register)
	r.POST("/api/auth/login", authLimit, authHandler.Login)
	r.POST("/api/auth/refresh", authHandler.Refresh)
	r.POST("/api/auth/logout", authHandler.Logout)

	// Restaurant routes
	r.GET("/api/restaurants", restaurantHandler.List)
	r.GET("/api/restaurants/search", restaurantHandler.Search)
	r.POST("/api/restaurants", middleware.AuthRequired(), restaurantHandler.Create)
	r.GET("/api/restaurants/:id", restaurantHandler.Get)
	r.POST("/api/restaurants/:id/visit", middleware.AuthRequired(), restaurantHandler.MarkVisited)

	// Post routes
	r.GET("/api/posts", postHandler.List)
	r.POST("/api/posts", middleware.AuthRequired(), postHandler.Create)
	r.POST("/api/posts/:id/like", middleware.AuthRequired(), postHandler.Like)
	r.POST("/api/posts/:id/comment", middleware.AuthRequired(), postHandler.Comment)

	// Roulette routes
	r.POST("/api/roulette/spin", rouletteHandler.Spin)
	r.POST("/api/roulette/dont-make-me-choose", rouletteHandler.DontMakeMeChoose)

	// User routes
	r.GET("/api/users/:id", userHandler.GetProfile)
	r.GET("/api/users/:id/visits", userHandler.GetVisits)
	r.GET("/api/users/:id/journey", userHandler.GetFoodJourney)
	r.POST("/api/users/location", userHandler.UpdateLocation)

	// Search routes
	r.GET("/api/search", restaurantHandler.FullSearch)

	log.Printf("🚀 NoIDK backend starting on :%s", cfg.AppPort)
	runServer(&http.Server{Addr: ":" + cfg.AppPort, Handler: r})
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
