package com.bookstore.dto;

import com.bookstore.model.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;


public class OrderItemDTO {
    private Long bookId;
    private String bookTitle;
    private Integer quantity;
    private BigDecimal price;

    // Constructors, Getters and Setters
    public OrderItemDTO() {}

    public OrderItemDTO(Long bookId, String bookTitle, Integer quantity, BigDecimal price) {
        this.bookId = bookId;
        this.bookTitle = bookTitle;
        this.quantity = quantity;
        this.price = price;
    }

    // Getters and Setters
    public Long getBookId() { return bookId; }
    public void setBookId(Long bookId) { this.bookId = bookId; }
    public String getBookTitle() { return bookTitle; }
    public void setBookTitle(String bookTitle) { this.bookTitle = bookTitle; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
}



