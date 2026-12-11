package routes

import (
	"github.com/arm-solusi/education-aid/internal/handlers"
	"github.com/arm-solusi/education-aid/internal/middleware"
	"github.com/arm-solusi/education-aid/internal/models"
	"github.com/gin-gonic/gin"
)

func Setup(
	r *gin.Engine,
	authH *handlers.AuthHandler,
	appH *handlers.ApplicationHandler,
	docH *handlers.DocumentHandler,
	dashH *handlers.DashboardHandler,
) {
	v1 := r.Group("/api/v1")

	// ─── Health ──────────────────────────────────────────────────
	v1.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok"})
	})

	// ─── Auth ────────────────────────────────────────────────────
	auth := v1.Group("/auth")
	{
		auth.POST("/login", authH.Login)
		auth.POST("/register", authH.Register)
		auth.GET("/me", middleware.AuthMiddleware(), authH.Me)
	}

	// ─── Applications ────────────────────────────────────────────
	apps := v1.Group("/applications")
	apps.Use(middleware.AuthMiddleware())
	{
		apps.POST("", middleware.RequireRole(models.RoleSiswa), appH.Create)
		apps.GET("", appH.List)
		apps.GET("/:id", appH.GetByID)
		apps.PUT("/:id", middleware.RequireRole(models.RoleSiswa), appH.Update)
		apps.POST("/:id/submit", middleware.RequireRole(models.RoleSiswa), appH.Submit)
		apps.POST("/:id/verify", middleware.RequireRole(models.RoleOperator), appH.Verify)
		apps.POST("/:id/assess", middleware.RequireRole(models.RoleAsesor), appH.Assess)
		apps.POST("/:id/survey", middleware.RequireRole(models.RoleAdmin), appH.Survey)

		// Documents
		apps.POST("/:id/documents", docH.Upload)
		apps.GET("/:id/documents", docH.List)
		apps.DELETE("/:id/documents/:docId", docH.Delete)
	}

	// ─── Dashboard ───────────────────────────────────────────────
	dash := v1.Group("/dashboard")
	dash.Use(middleware.AuthMiddleware())
	dash.Use(middleware.RequireRole(models.RoleAdmin, models.RoleAsesor, models.RoleOperator))
	{
		dash.GET("/stats", dashH.Stats)
		dash.GET("/applications", dashH.Applications)
	}
}
