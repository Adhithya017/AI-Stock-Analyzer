package com.stockanalyzer.repository;

import com.stockanalyzer.model.StockAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockAnalysisRepository extends JpaRepository<StockAnalysis, Long> {
    List<StockAnalysis> findByUserIdOrderByCreatedAtDesc(Long userId);
}
