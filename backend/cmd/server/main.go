package main

import (
	"log"
	"os"

	"github.com/arm-solusi/education-aid/internal/config"
	"github.com/arm-solusi/education-aid/internal/handlers"
	"github.com/arm-solusi/education-aid/internal/middleware"
	"github.com/arm-solusi/education-aid/internal/models"
	"github.com/arm-solusi/education-aid/internal/routes"
	"github.com/arm-solusi/education-aid/internal/services"
	"github.com/arm-solusi/education-aid/seeds"
	"github.com/gin-gonic/gin"
)

func main() {
	// Load config dari .env
	config.Load()

	// Connect DB
	db := config.InitDB()

	// Auto-migrate semua model
	if err := db.AutoMigrate(
		&models.User{},
		&models.Application{},
		&models.StudentProfile{},
		&models.Document{},
		&models.Assessment{},
		&models.SurveyResult{},
	); err != nil {
		log.Fatalf("Migration failed: %v", err)
	}
	log.Println("✅ Database migration completed")

	// Jalankan seed jika ada flag --seed
	for _, arg := range os.Args[1:] {
		if arg == "--seed" {
			seeds.Run(db)
		}
	}

	// Setup Gin
	if config.AppConfig.GinMode != "" {
		gin.SetMode(config.AppConfig.GinMode)
	}
	r := gin.Default()
	r.Use(middleware.CORSMiddleware())

	// Upload folder sebagai static files
	r.Static("/uploads", config.AppConfig.UploadDir)

	// Inisialisasi services
	authSvc := services.NewAuthService(db)
	appSvc := services.NewApplicationService(db)

	// Inisialisasi handlers
	authH := handlers.NewAuthHandler(authSvc)
	appH := handlers.NewApplicationHandler(appSvc)
	docH := handlers.NewDocumentHandler(db)
	dashH := handlers.NewDashboardHandler(db, appSvc)

	// Setup routes
	routes.Setup(r, authH, appH, docH, dashH)

	port := config.AppConfig.Port
	log.Printf("🚀 Server running on http://localhost:%s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
