package config

import (
	"os"
	"time"
)

// TokenTTL is how long a login lasts. There is no refresh token, so a shorter
// life would sign people out in the middle of a visit.
const TokenTTL = 7 * 24 * time.Hour

type Config struct {
	AppEnv          string
	AppPort         string
	DatabaseURL     string
	JWTSecret       string
	CORSOrigin      string
	UploadDir       string
	MapsProvider    string
	StorageProvider string
	SearchProvider  string
}

func Load() *Config {
	return &Config{
		AppEnv:          getEnv("APP_ENV", "development"),
		AppPort:         getEnv("APP_PORT", "8085"),
		DatabaseURL:     getEnv("DATABASE_URL", ""),
		JWTSecret:       getEnv("JWT_SECRET", ""),
		CORSOrigin:      getEnv("CORS_ORIGIN", "http://localhost:3008"),
		UploadDir:       getEnv("UPLOAD_DIR", "/app/uploads"),
		MapsProvider:    getEnv("MAPS_PROVIDER", "osm"),
		StorageProvider: getEnv("STORAGE_PROVIDER", "local"),
		SearchProvider:  getEnv("SEARCH_PROVIDER", "postgres"),
	}
}

func getEnv(key, defaultVal string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return defaultVal
}
