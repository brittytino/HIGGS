"use client";

import { useEffect, useRef } from "react";
import * as d3 from "d3";

interface Competency {
  competencyName: string;
  gnnScore: number;
}

export function RadarChart({ data, onNodeClick }: { data: Competency[], onNodeClick?: (competency: string) => void }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!data.length || !svgRef.current) return;

    // Format data: Sort to ensure consistent order, map to 0-1 range
    const formattedData = [...data].sort((a, b) => 
      a.competencyName.localeCompare(b.competencyName)
    ).map(d => ({
      axis: d.competencyName.replace("_", "\n"),
      value: d.gnnScore / 100, // assuming score is 0-100
      rawScore: d.gnnScore,
      originalName: d.competencyName
    }));

    const width = 400;
    const height = 400;
    const margin = 50;
    const radius = Math.min(width, height) / 2 - margin;
    const angleSlice = (Math.PI * 2) / formattedData.length;

    const svgElement = d3.select(svgRef.current);
    svgElement.selectAll("*").remove();

    const svg = svgElement
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${width/2},${height/2})`);

    // Create a tooltip div
    const tooltip = d3.select("body").append("div")
      .attr("class", "radar-tooltip")
      .style("position", "absolute")
      .style("visibility", "hidden")
      .style("background-color", "rgba(15, 23, 42, 0.95)")
      .style("color", "#f8fafc")
      .style("padding", "8px 12px")
      .style("border-radius", "8px")
      .style("font-size", "12px")
      .style("border", "1px solid rgba(99, 102, 241, 0.3)")
      .style("pointer-events", "none")
      .style("z-index", "100")
      .style("box-shadow", "0 10px 15px -3px rgba(0, 0, 0, 0.5)");

    // Clean up tooltip on unmount
    const cleanupTooltip = () => {
      d3.selectAll(".radar-tooltip").remove();
    };

    // Draw background grid (webs)
    const levels = 5;
    const gridG = svg.append("g").attr("class", "grid");
    
    for (let i = 0; i < levels; i++) {
      const levelFactor = radius * ((i + 1) / levels);
      gridG.selectAll(`.level-${i}`)
        .data(formattedData)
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
      .data(formattedData)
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
      .text(d => d.axis.split("\n")[0])
      .style("font-size", "10px")
      .style("fill", "#94a3b8")
      .style("font-weight", "500")
      .style("cursor", "pointer")
      .on("mouseover", function() { d3.select(this).style("fill", "#6366f1"); })
      .on("mouseout", function() { d3.select(this).style("fill", "#94a3b8"); })
      .on("click", (event, d) => onNodeClick?.(d.originalName));

    // Draw the blob
    const radarLine = d3.lineRadial<{axis: string, value: number}>()
      .curve(d3.curveCardinalClosed.tension(0.5))
      .angle((d, i) => i * angleSlice)
      .radius(d => d.value * radius);

    const blobG = svg.append("g").attr("class", "blob");

    blobG.append("path")
      .datum(formattedData)
      .attr("d", radarLine)
      .style("fill", "rgba(99, 102, 241, 0.2)")
      .style("stroke", "#6366f1")
      .style("stroke-width", "2px")
      .style("filter", "drop-shadow(0 0 10px rgba(99, 102, 241, 0.5))");

    // Draw data points (interactive nodes)
    blobG.selectAll(".dot")
      .data(formattedData)
      .enter()
      .append("circle")
      .attr("class", "dot")
      .attr("r", 6)
      .attr("cx", (d, i) => d.value * radius * Math.cos(angleSlice * i - Math.PI / 2))
      .attr("cy", (d, i) => d.value * radius * Math.sin(angleSlice * i - Math.PI / 2))
      .style("fill", "#06b6d4")
      .style("stroke", "#030712")
      .style("stroke-width", "2px")
      .style("cursor", "pointer")
      .on("mouseover", function(event, d) {
        d3.select(this)
          .transition().duration(200)
          .attr("r", 10)
          .style("fill", "#6366f1");
          
        tooltip.html(`
          <div style="font-weight: 600; margin-bottom: 2px;">${d.originalName.replace("_", " ")}</div>
          <div style="color: #06b6d4;">Score: ${d.rawScore}</div>
          <div style="font-size: 10px; color: #94a3b8; margin-top: 4px;">Click to drill down</div>
        `)
          .style("visibility", "visible")
          .style("top", (event.pageY - 10) + "px")
          .style("left", (event.pageX + 15) + "px");
      })
      .on("mousemove", function(event) {
        tooltip.style("top", (event.pageY - 10) + "px").style("left", (event.pageX + 15) + "px");
      })
      .on("mouseout", function() {
        d3.select(this)
          .transition().duration(200)
          .attr("r", 6)
          .style("fill", "#06b6d4");
        tooltip.style("visibility", "hidden");
      })
      .on("click", (event, d) => {
        if (onNodeClick) onNodeClick(d.originalName);
      });

    return cleanupTooltip;
  }, [data, onNodeClick]);

  return <svg ref={svgRef} className="w-full h-full overflow-visible" />;
}
