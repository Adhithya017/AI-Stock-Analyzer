package com.stockanalyzer.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class GroqApiClient {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    @Value("${groq.api.key}")
    private String groqApiKey;

    public GroqApiClient() {
        this.webClient = WebClient.builder()
                .baseUrl("https://api.groq.com/openai/v1")
                .build();
        this.objectMapper = new ObjectMapper();
    }

    public Map<String, Object> analyzeSentiment(String symbol, String articleTitle, String articleContent) {
        Map<String, Object> result = new HashMap<>();
        result.put("sentiment", "NEUTRAL");
        result.put("score", 50);
        result.put("reason", "Unable to analyze");

        try {
            String prompt = "Analyze this news article about " + symbol + " stock.\n\n" +
                    "Title: " + articleTitle + "\n" +
                    "Content: " + truncate(articleContent, 1500) + "\n\n" +
                    "Return ONLY valid JSON (no markdown, no code blocks) in this exact format:\n" +
                    "{\"sentiment\": \"POSITIVE or NEGATIVE or NEUTRAL\", \"score\": <number 0-100>, \"reason\": \"<brief reason>\"}";

            String response = callGroq(prompt);
            String cleaned = cleanJsonResponse(response);
            JsonNode json = objectMapper.readTree(cleaned);

            if (json.has("sentiment")) {
                result.put("sentiment", json.get("sentiment").asText().toUpperCase());
            }
            if (json.has("score")) {
                result.put("score", json.get("score").asInt());
            }
            if (json.has("reason")) {
                result.put("reason", json.get("reason").asText());
            }
        } catch (Exception e) {
            System.err.println("Error analyzing sentiment: " + e.getMessage());
        }

        return result;
    }

    public String generateReport(String symbol, List<Map<String, String>> articles) {
        StringBuilder articlesText = new StringBuilder();
        for (int i = 0; i < articles.size(); i++) {
            Map<String, String> article = articles.get(i);
            articlesText.append("Article ").append(i + 1).append(":\n");
            articlesText.append("Title: ").append(article.get("title")).append("\n");
            articlesText.append("Content: ").append(truncate(article.get("content"), 500)).append("\n\n");
        }

        String prompt = "You are a senior financial analyst. Based on these recent news articles about " + symbol + " stock, " +
                "write a comprehensive investor brief report.\n\n" +
                "Articles:\n" + articlesText + "\n\n" +
                "Structure your report with these sections:\n" +
                "## Market Mood\nOverall market sentiment analysis.\n\n" +
                "## Key Findings\nBullet points of the most important discoveries.\n\n" +
                "## Opportunities\nPotential upside factors and opportunities.\n\n" +
                "## Risk Factors\nPotential risks and concerns.\n\n" +
                "## Conclusion\nFinal investment outlook and recommendation.\n\n" +
                "Write in a professional, concise style. Use markdown formatting.";

        try {
            return callGroq(prompt);
        } catch (Exception e) {
            System.err.println("Error generating report: " + e.getMessage());
            return "Unable to generate report at this time. Please try again later.";
        }
    }

    private String callGroq(String prompt) {
        Map<String, Object> message = new HashMap<>();
        message.put("role", "user");
        message.put("content", prompt);

        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "llama-3.3-70b-versatile");
        requestBody.put("messages", List.of(message));
        requestBody.put("temperature", 0.3);
        requestBody.put("max_tokens", 2048);

        String response = webClient.post()
                .uri("/chat/completions")
                .header("Authorization", "Bearer " + groqApiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        try {
            JsonNode root = objectMapper.readTree(response);
            return root.get("choices").get(0).get("message").get("content").asText();
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse Groq response", e);
        }
    }

    private String cleanJsonResponse(String response) {
        String cleaned = response.trim();
        if (cleaned.startsWith("```json")) {
            cleaned = cleaned.substring(7);
        } else if (cleaned.startsWith("```")) {
            cleaned = cleaned.substring(3);
        }
        if (cleaned.endsWith("```")) {
            cleaned = cleaned.substring(0, cleaned.length() - 3);
        }
        return cleaned.trim();
    }

    private String truncate(String text, int maxLength) {
        if (text == null) return "";
        return text.length() > maxLength ? text.substring(0, maxLength) + "..." : text;
    }
}
