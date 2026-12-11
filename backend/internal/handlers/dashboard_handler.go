package handlers

import (
	"net/http"
	"strconv"

	"github.com/arm-solusi/education-aid/internal/models"
	"github.com/arm-solusi/education-aid/internal/services"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

type DashboardHandler struct {
	db     *gorm.DB
	appSvc *services.ApplicationService
}

func NewDashboardHandler(db *gorm.DB, appSvc *services.ApplicationService) *DashboardHandler {
	return &DashboardHandler{db: db, appSvc: appSvc}
}

func (h *DashboardHandler) Stats(c *gin.Context) {
	type statusCount struct {
		Status string
		Count  int64
	}
	type categoryCount struct {
		AutoCategory string
		Count        int64
	}

	var statusCounts []statusCount
	h.db.Model(&models.Application{}).
		Select("status, count(*) as count").
		Group("status").
		Scan(&statusCounts)

	var categoryCounts []categoryCount
	h.db.Model(&models.Assessment{}).
		Select("auto_category, count(*) as count").
		Group("auto_category").
		Scan(&categoryCounts)

	stats := map[string]int64{
		"total":           0,
		"draft":           0,
		"submitted":       0,
		"under_review":    0,
		"recommended":     0,
		"surveyed":        0,
		"approved":        0,
		"rejected":        0,
		"high_priority":   0,
		"medium_priority": 0,
		"low_priority":    0,
	}

	for _, sc := range statusCounts {
		stats[sc.Status] = sc.Count
		stats["total"] += sc.Count
	}
	for _, cc := range categoryCounts {
		switch cc.AutoCategory {
		case "high":
			stats["high_priority"] = cc.Count
		case "medium":
			stats["medium_priority"] = cc.Count
		case "low":
			stats["low_priority"] = cc.Count
		}
	}

	c.JSON(http.StatusOK, stats)
}

func (h *DashboardHandler) Applications(c *gin.Context) {
	userID := c.MustGet("user_id").(uuid.UUID)
	userRole := c.MustGet("user_role").(models.Role)
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "20"))

	apps, total, err := h.appSvc.List(services.ListFilter{
		Status:   c.Query("status"),
		Search:   c.Query("search"),
		Page:     page,
		Limit:    limit,
		UserID:   userID,
		UserRole: userRole,
	})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": apps, "total": total, "page": page, "limit": limit})
}
