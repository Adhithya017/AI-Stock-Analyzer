package com.stockanalyzer.repository;

import com.stockanalyzer.model.SentimentSummary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SentimentSummaryRepository extends JpaRepository<SentimentSummary, Long> {
    Optional<SentimentSummary> findByAnalysisId(Long analysisId);
}
