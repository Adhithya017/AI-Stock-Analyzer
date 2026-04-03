package com.stockanalyzer.service;

import com.stockanalyzer.dto.StockAnalysisResponse;
import com.stockanalyzer.model.NewsArticle;
import com.stockanalyzer.model.SentimentSummary;
import com.stockanalyzer.model.StockAnalysis;
import com.stockanalyzer.repository.NewsArticleRepository;
import com.stockanalyzer.repository.SentimentSummaryRepository;
import com.stockanalyzer.repository.StockAnalysisRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class StockAnalysisService {

    private final TavilyApiClient tavilyApiClient;
    private final GroqApiClient groqApiClient;
    private final StockAnalysisRepository stockAnalysisRepository;
    private final NewsArticleRepository newsArticleRepository;
    private final SentimentSummaryRepository sentimentSummaryRepository;

    public StockAnalysisService(TavilyApiClient tavilyApiClient,
                                GroqApiClient groqApiClient,
                                StockAnalysisRepository stockAnalysisRepository,
                                NewsArticleRepository newsArticleRepository,
                                SentimentSummaryRepository sentimentSummaryRepository) {
        this.tavilyApiClient = tavilyApiClient;
        this.groqApiClient = groqApiClient;
        this.stockAnalysisRepository = stockAnalysisRepository;
        this.newsArticleRepository = newsArticleRepository;
        this.sentimentSummaryRepository = sentimentSummaryRepository;
    }

    @Transactional
    public StockAnalysisResponse analyzeStock(String symbol, Long userId) {
        // Step 1: Fetch news
        List<Map<String, String>> rawArticles = tavilyApiClient.fetchNews(symbol);

        // Step 2: Create analysis record
        StockAnalysis analysis = StockAnalysis.builder()
                .userId(userId)
                .stockSymbol(symbol.toUpperCase())
                .build();
        analysis = stockAnalysisRepository.save(analysis);

        // Step 3: Analyze each article for sentiment
        List<NewsArticle> savedArticles = new ArrayList<>();
        int positiveCount = 0;
        int negativeCount = 0;
        int neutralCount = 0;
        int totalScore = 0;
        String topRisk = "";
        String topOpportunity = "";

        for (Map<String, String> rawArticle : rawArticles) {
            Map<String, Object> sentimentResult = groqApiClient.analyzeSentiment(
                    symbol, rawArticle.get("title"), rawArticle.get("content"));

            String sentiment = (String) sentimentResult.get("sentiment");
            int score = (int) sentimentResult.get("score");
            String reason = (String) sentimentResult.get("reason");

            NewsArticle article = NewsArticle.builder()
                    .analysisId(analysis.getId())
                    .title(rawArticle.get("title"))
                    .url(rawArticle.get("url"))
                    .content(rawArticle.get("content"))
                    .sentiment(sentiment)
                    .sentimentScore(score)
                    .sentimentReason(reason)
                    .publishedAt(parseDate(rawArticle.get("publishedDate")))
                    .build();

            article = newsArticleRepository.save(article);
            savedArticles.add(article);

            totalScore += score;
            switch (sentiment) {
                case "POSITIVE":
                    positiveCount++;
                    if (topOpportunity.isEmpty()) topOpportunity = reason;
                    break;
                case "NEGATIVE":
                    negativeCount++;
                    if (topRisk.isEmpty()) topRisk = reason;
                    break;
                default:
                    neutralCount++;
                    break;
            }
        }

        // Step 4: Calculate mood score
        int moodScore = rawArticles.isEmpty() ? 50 : totalScore / rawArticles.size();
        String overallSentiment;
        if (moodScore >= 61) {
            overallSentiment = "BULLISH";
        } else if (moodScore >= 31) {
            overallSentiment = "NEUTRAL";
        } else {
            overallSentiment = "BEARISH";
        }

        // Step 5: Generate AI report
        String aiReport = groqApiClient.generateReport(symbol, rawArticles);

        // Step 6: Update analysis
        analysis.setMarketMoodScore(moodScore);
        analysis.setOverallSentiment(overallSentiment);
        analysis.setAiReport(aiReport);
        analysis = stockAnalysisRepository.save(analysis);

        // Step 7: Save sentiment summary
        SentimentSummary summary = SentimentSummary.builder()
                .analysisId(analysis.getId())
                .positiveCount(positiveCount)
                .negativeCount(negativeCount)
                .neutralCount(neutralCount)
                .topRisk(topRisk.isEmpty() ? "No significant risks identified" : topRisk)
                .topOpportunity(topOpportunity.isEmpty() ? "No clear opportunities identified" : topOpportunity)
                .build();
        summary = sentimentSummaryRepository.save(summary);

        return StockAnalysisResponse.builder()
                .id(analysis.getId())
                .stockSymbol(analysis.getStockSymbol())
                .marketMoodScore(moodScore)
                .overallSentiment(overallSentiment)
                .aiReport(aiReport)
                .createdAt(analysis.getCreatedAt())
                .articles(savedArticles)
                .sentimentSummary(summary)
                .build();
    }

    public List<StockAnalysisResponse> getHistory(Long userId) {
        List<StockAnalysis> analyses = stockAnalysisRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<StockAnalysisResponse> responses = new ArrayList<>();

        for (StockAnalysis analysis : analyses) {
            responses.add(StockAnalysisResponse.builder()
                    .id(analysis.getId())
                    .stockSymbol(analysis.getStockSymbol())
                    .marketMoodScore(analysis.getMarketMoodScore())
                    .overallSentiment(analysis.getOverallSentiment())
                    .aiReport(analysis.getAiReport())
                    .createdAt(analysis.getCreatedAt())
                    .build());
        }

        return responses;
    }

    public StockAnalysisResponse getAnalysis(Long analysisId, Long userId) {
        StockAnalysis analysis = stockAnalysisRepository.findById(analysisId)
                .orElseThrow(() -> new RuntimeException("Analysis not found"));

        if (!analysis.getUserId().equals(userId)) {
            throw new RuntimeException("Unauthorized access to analysis");
        }

        List<NewsArticle> articles = newsArticleRepository.findByAnalysisId(analysisId);
        SentimentSummary summary = sentimentSummaryRepository.findByAnalysisId(analysisId).orElse(null);

        return StockAnalysisResponse.builder()
                .id(analysis.getId())
                .stockSymbol(analysis.getStockSymbol())
                .marketMoodScore(analysis.getMarketMoodScore())
                .overallSentiment(analysis.getOverallSentiment())
                .aiReport(analysis.getAiReport())
                .createdAt(analysis.getCreatedAt())
                .articles(articles)
                .sentimentSummary(summary)
                .build();
    }

    private LocalDateTime parseDate(String dateStr) {
        if (dateStr == null || dateStr.isEmpty()) {
            return LocalDateTime.now();
        }
        try {
            return LocalDateTime.parse(dateStr, DateTimeFormatter.ISO_DATE_TIME);
        } catch (Exception e) {
            try {
                return LocalDateTime.parse(dateStr, DateTimeFormatter.ofPattern("yyyy-MM-dd"));
            } catch (Exception e2) {
                return LocalDateTime.now();
            }
        }
    }
}
