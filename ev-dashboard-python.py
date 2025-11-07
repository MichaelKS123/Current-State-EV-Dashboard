"""
Current State EV Dashboard - Data Processing Module
Created by: Michael Semera

This module handles data collection, cleaning, and processing for the UK EV Dashboard.
It provides functions to analyze EV adoption rates, charging infrastructure, and
generate insights for visualization.
"""

import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from typing import Dict, List, Tuple
import warnings
warnings.filterwarnings('ignore')


class EVDataProcessor:
    """
    Main class for processing UK Electric Vehicle data.
    Handles data ingestion, cleaning, transformation, and analysis.
    """
    
    def __init__(self):
        self.uk_regions = [
            'London', 'South East', 'East of England', 'South West',
            'West Midlands', 'East Midlands', 'Yorkshire and The Humber',
            'North West', 'North East', 'Scotland', 'Wales', 'Northern Ireland'
        ]
        
        # UK regional populations (thousands) - Mid-2023 estimates
        self.population_data = {
            'London': 8982,
            'South East': 9180,
            'East of England': 6236,
            'South West': 5624,
            'West Midlands': 5934,
            'East Midlands': 4836,
            'Yorkshire and The Humber': 5481,
            'North West': 7341,
            'North East': 2647,
            'Scotland': 5454,
            'Wales': 3136,
            'Northern Ireland': 1895
        }
        
    def generate_sample_ev_data(self) -> pd.DataFrame:
        """
        Generate realistic sample EV registration data for UK regions.
        In production, this would load from DfT or other official sources.
        
        Returns:
            DataFrame with regional EV statistics
        """
        print("📊 Generating sample UK EV data...")
        
        data = []
        base_date = datetime(2020, 1, 1)
        
        for region in self.uk_regions:
            population = self.population_data[region]
            
            # Generate realistic EV numbers based on region characteristics
            # London and South East have higher adoption rates
            if region in ['London', 'South East']:
                base_evs = population * 12  # Higher adoption
                growth_factor = 1.25
            elif region in ['Scotland', 'East of England']:
                base_evs = population * 9
                growth_factor = 1.22
            else:
                base_evs = population * 6
                growth_factor = 1.18
            
            # Generate time series data
            for months_offset in range(0, 48, 3):  # Quarterly data for 4 years
                date = base_date + timedelta(days=months_offset * 30)
                
                # Apply exponential growth
                quarter_multiplier = (1 + (months_offset / 12) * 0.15)
                total_evs = int(base_evs * quarter_multiplier * np.random.uniform(0.95, 1.05))
                
                # Split into BEV and PHEV (BEV growing faster)
                bev_ratio = 0.55 + (months_offset / 48) * 0.15  # Increasing BEV share
                bev_count = int(total_evs * bev_ratio)
                phev_count = total_evs - bev_count
                
                # New registrations (quarterly)
                new_registrations = int(total_evs * 0.08 * np.random.uniform(0.9, 1.1))
                
                # Charging infrastructure
                # Ratio improves over time: from 1:15 to 1:8
                target_ratio = 15 - (months_offset / 48) * 7
                charging_points = int(total_evs / target_ratio)
                
                # Split charging types
                rapid_ratio = 0.12 + (months_offset / 48) * 0.08  # Increasing rapid chargers
                rapid_chargers = int(charging_points * rapid_ratio)
                fast_chargers = int(charging_points * 0.35)
                standard_chargers = charging_points - rapid_chargers - fast_chargers
                
                data.append({
                    'date': date,
                    'region': region,
                    'population': population,
                    'total_evs': total_evs,
                    'bev': bev_count,
                    'phev': phev_count,
                    'new_registrations': new_registrations,
                    'charging_points': charging_points,
                    'rapid_chargers': rapid_chargers,
                    'fast_chargers': fast_chargers,
                    'standard_chargers': standard_chargers
                })
        
        df = pd.DataFrame(data)
        print(f"✅ Generated {len(df)} records across {len(self.uk_regions)} regions")
        return df
    
    def calculate_metrics(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Calculate derived metrics for EV analysis.
        
        Args:
            df: Raw EV data DataFrame
            
        Returns:
            DataFrame with additional calculated metrics
        """
        print("🔢 Calculating metrics...")
        
        # Per capita metrics (per 1,000 residents)
        df['evs_per_capita'] = (df['total_evs'] / df['population']) * 1000
        df['chargers_per_capita'] = (df['charging_points'] / df['population']) * 1000
        
        # Infrastructure adequacy metrics
        df['evs_per_charger'] = df['total_evs'] / df['charging_points']
        df['chargers_per_100_evs'] = (df['charging_points'] / df['total_evs']) * 100
        
        # Coverage index (optimal range: 5-10 chargers per 100 EVs)
        df['coverage_index'] = np.clip(df['chargers_per_100_evs'] / 10, 0, 1) * 100
        
        # Infrastructure gap (negative = surplus, positive = deficit)
        optimal_ratio = 0.08  # 8 chargers per 100 EVs
        df['infrastructure_gap'] = (df['total_evs'] * optimal_ratio) - df['charging_points']
        
        # Market share
        df['bev_share'] = (df['bev'] / df['total_evs']) * 100
        df['phev_share'] = (df['phev'] / df['total_evs']) * 100
        
        # Rapid charger availability
        df['rapid_charger_ratio'] = (df['rapid_chargers'] / df['charging_points']) * 100
        
        print("✅ Metrics calculated")
        return df
    
    def calculate_growth_rates(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Calculate year-over-year and quarter-over-quarter growth rates.
        
        Args:
            df: DataFrame with time series data
            
        Returns:
            DataFrame with growth rate columns
        """
        print("📈 Calculating growth rates...")
        
        df = df.sort_values(['region', 'date'])
        
        # Calculate YoY growth (comparing to same quarter previous year)
        df['evs_yoy_growth'] = df.groupby('region')['total_evs'].pct_change(periods=4) * 100
        df['chargers_yoy_growth'] = df.groupby('region')['charging_points'].pct_change(periods=4) * 100
        
        # Calculate QoQ growth
        df['evs_qoq_growth'] = df.groupby('region')['total_evs'].pct_change() * 100
        
        print("✅ Growth rates calculated")
        return df
    
    def identify_regional_leaders(self, df: pd.DataFrame, metric: str = 'evs_per_capita',
                                 top_n: int = 5) -> pd.DataFrame:
        """
        Identify top performing regions for a given metric.
        
        Args:
            df: DataFrame with regional data
            metric: Column name to rank by
            top_n: Number of top regions to return
            
        Returns:
            DataFrame with top N regions
        """
        latest_date = df['date'].max()
        latest_data = df[df['date'] == latest_date]
        
        top_regions = (latest_data.nlargest(top_n, metric)
                      [['region', metric, 'total_evs', 'charging_points']])
        
        return top_regions
    
    def analyze_infrastructure_gaps(self, df: pd.DataFrame) -> Dict:
        """
        Analyze charging infrastructure gaps and needs.
        
        Args:
            df: DataFrame with infrastructure data
            
        Returns:
            Dictionary with gap analysis results
        """
        print("🔍 Analyzing infrastructure gaps...")
        
        latest_date = df['date'].max()
        latest_data = df[df['date'] == latest_date]
        
        # Regions with infrastructure deficit
        deficit_regions = latest_data[latest_data['infrastructure_gap'] > 0].copy()
        deficit_regions = deficit_regions.sort_values('infrastructure_gap', ascending=False)
        
        # Total infrastructure needed
        total_gap = deficit_regions['infrastructure_gap'].sum()
        
        # Regions with low rapid charger availability
        low_rapid = latest_data[latest_data['rapid_charger_ratio'] < 10].copy()
        
        analysis = {
            'total_chargers_needed': int(total_gap),
            'regions_with_deficit': len(deficit_regions),
            'deficit_regions': deficit_regions[['region', 'infrastructure_gap', 
                                               'chargers_per_100_evs']].to_dict('records'),
            'low_rapid_charger_regions': low_rapid['region'].tolist(),
            'avg_coverage_index': latest_data['coverage_index'].mean()
        }
        
        print(f"✅ Found {analysis['regions_with_deficit']} regions with infrastructure deficits")
        return analysis
    
    def generate_forecasts(self, df: pd.DataFrame, periods: int = 8) -> pd.DataFrame:
        """
        Generate simple forecasts for EV adoption and infrastructure.
        Uses exponential smoothing for trend projection.
        
        Args:
            df: Historical data
            periods: Number of quarters to forecast
            
        Returns:
            DataFrame with forecasted values
        """
        print(f"🔮 Generating {periods}-quarter forecast...")
        
        forecasts = []
        
        for region in self.uk_regions:
            region_data = df[df['region'] == region].sort_values('date')
            
            # Simple exponential growth model
            recent_data = region_data.tail(4)  # Last year
            avg_growth = recent_data['evs_qoq_growth'].mean() / 100
            
            last_evs = region_data.iloc[-1]['total_evs']
            last_chargers = region_data.iloc[-1]['charging_points']
            last_date = region_data.iloc[-1]['date']
            
            for i in range(1, periods + 1):
                forecast_date = last_date + timedelta(days=i * 90)
                forecast_evs = int(last_evs * ((1 + avg_growth) ** i))
                
                # Infrastructure grows slightly faster to catch up
                forecast_chargers = int(last_chargers * ((1 + avg_growth * 1.15) ** i))
                
                forecasts.append({
                    'date': forecast_date,
                    'region': region,
                    'total_evs': forecast_evs,
                    'charging_points': forecast_chargers,
                    'forecast': True
                })
        
        forecast_df = pd.DataFrame(forecasts)
        print("✅ Forecasts generated")
        return forecast_df
    
    def create_summary_report(self, df: pd.DataFrame) -> Dict:
        """
        Create a comprehensive summary report of UK EV adoption.
        
        Args:
            df: Processed data DataFrame
            
        Returns:
            Dictionary with summary statistics
        """
        print("📋 Creating summary report...")
        
        latest_date = df['date'].max()
        latest_data = df[df['date'] == latest_date]
        
        # Previous period for comparison
        prev_date = latest_date - timedelta(days=365)
        prev_data = df[df['date'] == prev_date]
        
        summary = {
            'report_date': latest_date.strftime('%Y-%m-%d'),
            'total_evs_uk': int(latest_data['total_evs'].sum()),
            'total_charging_points': int(latest_data['charging_points'].sum()),
            'total_population': int(latest_data['population'].sum()),
            'uk_evs_per_capita': (latest_data['total_evs'].sum() / 
                                 latest_data['population'].sum()) * 1000,
            'yoy_ev_growth': ((latest_data['total_evs'].sum() - 
                              prev_data['total_evs'].sum()) / 
                              prev_data['total_evs'].sum()) * 100,
            'yoy_infrastructure_growth': ((latest_data['charging_points'].sum() - 
                                          prev_data['charging_points'].sum()) / 
                                          prev_data['charging_points'].sum()) * 100,
            'bev_percentage': (latest_data['bev'].sum() / 
                              latest_data['total_evs'].sum()) * 100,
            'avg_evs_per_charger': (latest_data['total_evs'].sum() / 
                                   latest_data['charging_points'].sum()),
            'top_region': latest_data.nlargest(1, 'evs_per_capita').iloc[0]['region'],
            'top_region_per_capita': latest_data.nlargest(1, 'evs_per_capita').iloc[0]['evs_per_capita']
        }
        
        print("✅ Summary report created")
        return summary
    
    def export_for_powerbi(self, df: pd.DataFrame, filepath: str):
        """
        Export processed data in Power BI friendly format.
        
        Args:
            df: Processed DataFrame
            filepath: Output file path
        """
        print(f"💾 Exporting data for Power BI to {filepath}...")
        
        # Ensure proper date formatting
        df['date'] = pd.to_datetime(df['date'])
        df['year'] = df['date'].dt.year
        df['quarter'] = df['date'].dt.quarter
        df['month'] = df['date'].dt.month
        
        # Export to CSV
        df.to_csv(filepath, index=False)
        print("✅ Export complete")
    
    def process_full_pipeline(self) -> Tuple[pd.DataFrame, Dict]:
        """
        Execute the complete data processing pipeline.
        
        Returns:
            Tuple of (processed DataFrame, summary report)
        """
        print("\n" + "="*70)
        print("🚀 Starting UK EV Data Processing Pipeline")
        print("   Created by: Michael Semera")
        print("="*70 + "\n")
        
        # Step 1: Generate/Load data
        df = self.generate_sample_ev_data()
        
        # Step 2: Calculate metrics
        df = self.calculate_metrics(df)
        
        # Step 3: Calculate growth rates
        df = self.calculate_growth_rates(df)
        
        # Step 4: Create summary report
        summary = self.create_summary_report(df)
        
        # Step 5: Infrastructure gap analysis
        gap_analysis = self.analyze_infrastructure_gaps(df)
        summary['infrastructure_analysis'] = gap_analysis
        
        # Step 6: Generate forecasts
        forecasts = self.generate_forecasts(df)
        
        # Step 7: Print summary
        self._print_summary(summary)
        
        print("\n" + "="*70)
        print("✨ Pipeline execution complete!")
        print("="*70 + "\n")
        
        return df, summary
    
    def _print_summary(self, summary: Dict):
        """Print formatted summary to console"""
        print("\n" + "="*70)
        print("📊 UK EV ADOPTION SUMMARY REPORT")
        print("="*70)
        print(f"\n📅 Report Date: {summary['report_date']}")
        print(f"\n🚗 Total EVs: {summary['total_evs_uk']:,}")
        print(f"⚡ Charging Points: {summary['total_charging_points']:,}")
        print(f"👥 EVs per 1,000 people: {summary['uk_evs_per_capita']:.2f}")
        print(f"\n📈 Year-over-Year Growth:")
        print(f"   • EV Registrations: +{summary['yoy_ev_growth']:.1f}%")
        print(f"   • Infrastructure: +{summary['yoy_infrastructure_growth']:.1f}%")
        print(f"\n🔋 Market Composition:")
        print(f"   • BEV Share: {summary['bev_percentage']:.1f}%")
        print(f"   • PHEV Share: {100 - summary['bev_percentage']:.1f}%")
        print(f"\n🏆 Regional Leader: {summary['top_region']}")
        print(f"   ({summary['top_region_per_capita']:.2f} EVs per 1,000 people)")
        print(f"\n⚠️  Infrastructure Gaps:")
        infra = summary['infrastructure_analysis']
        print(f"   • Chargers Needed: {infra['total_chargers_needed']:,}")
        print(f"   • Regions with Deficit: {infra['regions_with_deficit']}")
        print("="*70)


def main():
    """Main execution function"""
    # Initialize processor
    processor = EVDataProcessor()
    
    # Run full pipeline
    df, summary = processor.process_full_pipeline()
    
    # Export data
    output_path = 'ev_dashboard_data.csv'
    processor.export_for_powerbi(df, output_path)
    
    print(f"\n✅ Data exported to: {output_path}")
    print("📊 Ready for visualization in Power BI, Tableau, or Python dashboard")
    
    return df, summary


if __name__ == "__main__":
    df, summary = main()