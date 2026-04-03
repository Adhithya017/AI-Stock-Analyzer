package com.stockanalyzer.dto;

import com.stockanalyzer.model.NewsArticle;
import com.stockanalyzer.model.SentimentSummary;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockAnalysisResponse {
    private Long id;
    private String stockSymbol;
    private Integer marketMoodScore;
    private String overallSentiment;
    private String aiReport;
    private LocalDateTime createdAt;
    private List<NewsArticle> articles;
    private SentimentSummary sentimentSummary;
}
