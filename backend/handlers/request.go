package handlers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

// currentUser is the signed-in user. Only for routes behind middleware.AuthRequired.
func currentUser(c *gin.Context) uuid.UUID {
	return c.MustGet("userID").(uuid.UUID)
}

// parseID reads an id sent by the client. When it is not a UUID it answers 400 and returns false.
func parseID(c *gin.Context, field, value string) (uuid.UUID, bool) {
	id, err := uuid.Parse(value)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": gin.H{"code": "VALIDATION_ERROR", "message": field + " must be a valid id"}})
		return uuid.Nil, false
	}
	return id, true
}
