package com.stockanalyzer.controller;

import com.stockanalyzer.dto.StockAnalysisRequest;
import com.stockanalyzer.dto.StockAnalysisResponse;
import com.stockanalyzer.model.User;
import com.stockanalyzer.service.StockAnalysisService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stock")
public class StockController {

    private final StockAnalysisService stockAnalysisService;

    public StockController(StockAnalysisService stockAnalysisService) {
        this.stockAnalysisService = stockAnalysisService;
    }

    @PostMapping("/analyze")
    public ResponseEntity<?> analyzeStock(@Valid @RequestBody StockAnalysisRequest request,
                                          Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            StockAnalysisResponse response = stockAnalysisService.analyzeStock(
                    request.getStockSymbol(), user.getId());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Analysis failed: " + e.getMessage()));
        }
    }

    @GetMapping("/history")
    public ResponseEntity<List<StockAnalysisResponse>> getHistory(Authentication authentication) {
        User user = (User) authentication.getPrincipal();
        List<StockAnalysisResponse> history = stockAnalysisService.getHistory(user.getId());
        return ResponseEntity.ok(history);
    }

    @GetMapping("/analysis/{id}")
    public ResponseEntity<?> getAnalysis(@PathVariable Long id, Authentication authentication) {
        try {
            User user = (User) authentication.getPrincipal();
            StockAnalysisResponse response = stockAnalysisService.getAnalysis(id, user.getId());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        }
    }
}
