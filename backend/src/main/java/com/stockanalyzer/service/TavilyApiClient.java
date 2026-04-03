package com.stockanalyzer.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class TavilyApiClient {

    private final WebClient webClient;
    private final ObjectMapper objectMapper;

    @Value("${tavily.api.key}")
    private String tavilyApiKey;

    public TavilyApiClient() {
        this.webClient = WebClient.builder()
                .baseUrl("https://api.tavily.com")
                .build();
        this.objectMapper = new ObjectMapper();
    }

    public List<Map<String, String>> fetchNews(String symbol) {
        List<Map<String, String>> articles = new ArrayList<>();

        try {
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("api_key", tavilyApiKey);
            requestBody.put("query", symbol + " stock news analysis latest 2025");
            requestBody.put("max_results", 6);
            requestBody.put("search_depth", "advanced");

            String response = webClient.post()
                    .uri("/search")
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            JsonNode root = objectMapper.readTree(response);
            JsonNode results = root.get("results");

            if (results != null && results.isArray()) {
                for (JsonNode result : results) {
                    Map<String, String> article = new HashMap<>();
                    article.put("title", result.has("title") ? result.get("title").asText() : "No title");
                    article.put("url", result.has("url") ? result.get("url").asText() : "");
                    article.put("content", result.has("content") ? result.get("content").asText() : "");
                    article.put("publishedDate", result.has("published_date") ? result.get("published_date").asText() : "");
                    articles.add(article);
                }
            }
        } catch (Exception e) {
            System.err.println("Error fetching news from Tavily: " + e.getMessage());
        }

        return articles;
    }
}
