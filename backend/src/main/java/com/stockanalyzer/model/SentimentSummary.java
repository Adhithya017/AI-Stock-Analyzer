package com.stockanalyzer.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "sentiment_summary")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SentimentSummary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "analysis_id", nullable = false, unique = true)
    private Long analysisId;

    @Column(name = "positive_count")
    private Integer positiveCount;

    @Column(name = "negative_count")
    private Integer negativeCount;

    @Column(name = "neutral_count")
    private Integer neutralCount;

    @Column(name = "top_risk", columnDefinition = "TEXT")
    private String topRisk;

    @Column(name = "top_opportunity", columnDefinition = "TEXT")
    private String topOpportunity;
}
