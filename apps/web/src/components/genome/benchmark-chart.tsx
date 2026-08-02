"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";

export interface BenchmarkData {
  axis: string;
  userScore: number;
  benchmarkScore: number;
}

export function BenchmarkChart({ data }: { data: BenchmarkData[] }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!data.length || !svgRef.current) return;

    const width = 400;
    const height = 400;
    const margin = 50;
    const radius = Math.min(width, height) / 2 - margin;
    const angleSlice = (Math.PI * 2) / data.length;

    const svgElement = d3.select(svgRef.current);
    svgElement.selectAll("*").remove();

    const svg = svgElement
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${width/2},${height/2})`);

    // Draw background grid (webs)
    const levels = 5;
    const gridG = svg.append("g").attr("class", "grid");
    
    for (let i = 0; i < levels; i++) {
      const levelFactor = radius * ((i + 1) / levels);
      gridG.selectAll(`.level-${i}`)
        .data(data)
        .enter()
        .append("line")
        .attr("x1", (d, j) => levelFactor * Math.cos(angleSlice * j - Math.PI / 2))
        .attr("y1", (d, j) => levelFactor * Math.sin(angleSlice * j - Math.PI / 2))
        .attr("x2", (d, j) => levelFactor * Math.cos(angleSlice * (j + 1) - Math.PI / 2))
        .attr("y2", (d, j) => levelFactor * Math.sin(angleSlice * (j + 1) - Math.PI / 2))
        .style("stroke", "rgba(99, 102, 241, 0.15)")
        .style("stroke-width", "1px");
    }

    // Draw axes
    const axisG = svg.append("g").attr("class", "axes");
    const axes = axisG.selectAll(".axis")
      .data(data)
      .enter()
      .append("g")
      .attr("class", "axis");

    axes.append("line")
      .attr("x1", 0)
      .attr("y1", 0)
      .attr("x2", (d, i) => radius * Math.cos(angleSlice * i - Math.PI / 2))
      .attr("y2", (d, i) => radius * Math.sin(angleSlice * i - Math.PI / 2))
      .style("stroke", "rgba(99, 102, 241, 0.2)")
      .style("stroke-width", "1px")
      .style("stroke-dasharray", "4,4");

    // Axis labels
    axes.append("text")
      .attr("class", "legend")
      .attr("text-anchor", "middle")
      .attr("dy", "0.35em")
      .attr("x", (d, i) => (radius + 25) * Math.cos(angleSlice * i - Math.PI / 2))
      .attr("y", (d, i) => (radius + 25) * Math.sin(angleSlice * i - Math.PI / 2))
      .text(d => d.axis)
      .style("font-size", "10px")
      .style("fill", "#94a3b8")
      .style("font-weight", "500");

    // Radar line generator
    const radarLine = d3.lineRadial<number>()
      .curve(d3.curveCardinalClosed.tension(0.5))
      .angle((d, i) => i * angleSlice)
      .radius(d => d * radius);

    // 1. Draw Benchmark Blob (Base Layer)
    const benchmarkValues = data.map(d => d.benchmarkScore / 100);
    svg.append("path")
      .datum(benchmarkValues)
      .attr("d", radarLine)
      .style("fill", "rgba(148, 163, 184, 0.1)")
      .style("stroke", "#94a3b8")
      .style("stroke-width", "1.5px")
      .style("stroke-dasharray", "4,4");

    // 2. Draw User Blob (Overlay)
    const userValues = data.map(d => d.userScore / 100);
    svg.append("path")
      .datum(userValues)
      .attr("d", radarLine)
      .style("fill", "rgba(99, 102, 241, 0.25)")
      .style("stroke", "#6366f1")
      .style("stroke-width", "2px")
      .style("filter", "drop-shadow(0 0 10px rgba(99, 102, 241, 0.5))");

  }, [data]);

  return <svg ref={svgRef} className="w-full h-full overflow-visible" />;
}
