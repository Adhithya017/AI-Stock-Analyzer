package com.stockanalyzer.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "stock_analysis")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockAnalysis {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "stock_symbol", nullable = false)
    private String stockSymbol;

    @Column(name = "market_mood_score")
    private Integer marketMoodScore;

    @Column(name = "overall_sentiment")
    private String overallSentiment;

    @Column(name = "ai_report", columnDefinition = "TEXT")
    private String aiReport;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "analysisId", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<NewsArticle> articles;

    @OneToOne(mappedBy = "analysisId", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private SentimentSummary sentimentSummary;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
