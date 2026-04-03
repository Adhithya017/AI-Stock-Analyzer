package com.stockanalyzer.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "news_articles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NewsArticle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "analysis_id", nullable = false)
    private Long analysisId;

    @Column(length = 2048)
    private String url;

    @Column(length = 1024)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String content;

    private String sentiment;

    @Column(name = "sentiment_score")
    private Integer sentimentScore;

    @Column(name = "sentiment_reason", columnDefinition = "TEXT")
    private String sentimentReason;

    @Column(name = "published_at")
    private LocalDateTime publishedAt;
}
