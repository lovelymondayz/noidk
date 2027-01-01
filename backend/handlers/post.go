package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/lovelymondayz/noidk/backend/repository"
)

type PostHandler struct {
	repo *repository.PostRepository
}

func NewPostHandler() *PostHandler {
	return &PostHandler{
		repo: repository.NewPostRepository(),
	}
}

func (h *PostHandler) List(c *gin.Context) {
	filters := map[string]interface{}{}

	if userID := c.Query("userId"); userID != "" {
		id, ok := parseID(c, "userId", userID)
		if !ok {
			return
		}
		filters["userID"] = id
	}
	if restaurantID := c.Query("restaurantId"); restaurantID != "" {
		id, ok := parseID(c, "restaurantId", restaurantID)
		if !ok {
			return
		}
		filters["restaurantID"] = id
	}

	posts, err := h.repo.List(c.Request.Context(), filters)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": gin.H{"code": "INTERNAL_ERROR", "message": err.Error()}})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": gin.H{
			"posts": posts,
			"meta":  gin.H{"page": 1, "limit": 20, "total": len(posts)},
		},
	})
}

func (h *PostHandler) Create(c *gin.Context) {
	var req struct {
		RestaurantID string   `json:"restaurantId" binding:"required"`
		Content      string   `json:"content" binding:"required"`
		Rating       *int     `json:"rating"`
		WouldReturn  *bool    `json:"wouldReturn"`
		FavoriteMenu string   `json:"favoriteMenu"`
		Tips         string   `json:"tips"`
		Images       []string `json:"images"`
		Tags         []string `json:"tags"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": gin.H{"code": "VALIDATION_ERROR", "message": err.Error()}})
		return
	}

	restaurantID, ok := parseID(c, "restaurantId", req.RestaurantID)
	if !ok {
		return
	}

	id, err := h.repo.Create(c.Request.Context(), currentUser(c), restaurantID, req.Content, req.Rating, req.WouldReturn, req.FavoriteMenu, req.Tips, req.Images, req.Tags)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": gin.H{"code": "INTERNAL_ERROR", "message": err.Error()}})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"data": gin.H{
			"id":      id,
			"content": req.Content,
		},
	})
}

func (h *PostHandler) Like(c *gin.Context) {
	postID, ok := parseID(c, "id", c.Param("id"))
	if !ok {
		return
	}

	if err := h.repo.Like(c.Request.Context(), currentUser(c), postID); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": gin.H{"code": "INTERNAL_ERROR", "message": err.Error()}})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": gin.H{"postId": postID, "liked": true}})
}

func (h *PostHandler) Comment(c *gin.Context) {
	c.JSON(http.StatusNotImplemented, gin.H{"error": gin.H{"code": "NOT_IMPLEMENTED", "message": "Comments are not available yet"}})
}
