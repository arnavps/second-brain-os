import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Filter, Settings, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import ForceGraph2D from 'react-force-graph-2d';
import { useQuery } from '@tanstack/react-query';

interface GraphNode {
  id: string;
  type: string;
  title: string;
  metadata: any;
}

interface GraphLink {
  source: string;
  target: string;
  similarity: number;
}

interface GraphData {
  nodes: GraphNode[];
  links: GraphLink[]; // Changed from 'edges' to 'links' to match ForceGraph2D expectations
}

const KnowledgeGraph: React.FC = () => {
  const graphContainerRef = useRef<HTMLDivElement>(null);
  const fgRef = useRef<any>();
  const [graphData, setGraphData] = useState<GraphData>({ nodes: [], links: [] }); // Updated state initialization
  const [hoverNode, setHoverNode] = useState<GraphNode | null>(null);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Mock data for the knowledge graph - convert edges to links
  const mockGraphData: GraphData = {
    nodes: [
      { id: '1', type: 'note', title: 'Neural Networks', metadata: {} },
      { id: '2', type: 'bookmark', title: 'AI Ethics', metadata: {} },
      { id: '3', type: 'highlight', title: 'Machine Learning', metadata: {} },
      { id: '4', type: 'file', title: 'Research Paper', metadata: {} },
      { id: '5', type: 'note', title: 'Cognitive Science', metadata: {} },
      { id: '6', type: 'screenshot', title: 'Architecture Diagram', metadata: {} },
      { id: '7', type: 'note', title: 'Transformer Models', metadata: {} },
      { id: '8', type: 'bookmark', title: 'NLP Concepts', metadata: {} },
    ],
    links: [ // Changed from 'edges' to 'links'
      { source: '1', target: '3', similarity: 0.89 },
      { source: '1', target: '7', similarity: 0.85 },
      { source: '2', target: '5', similarity: 0.78 },
      { source: '3', target: '7', similarity: 0.92 },
      { source: '4', target: '7', similarity: 0.81 },
      { source: '5', target: '6', similarity: 0.75 },
      { source: '6', target: '8', similarity: 0.72 },
      { source: '3', target: '8', similarity: 0.83 },
      { source: '1', target: '5', similarity: 0.77 },
    ],
  };

  // Fetch graph data
  const { data: fetchedGraphData = mockGraphData, isLoading } = useQuery({
    queryKey: ['graph-data'],
    queryFn: async () => {
      // In a real app, this would fetch from the API
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 800));
      return mockGraphData;
    },
  });

  // Update the graph data when fetched data changes
  useEffect(() => {
    if (fetchedGraphData) {
      setGraphData(fetchedGraphData);
    }
  }, [fetchedGraphData]);

  // Update the graph when data changes
  useEffect(() => {
    if (fgRef.current && graphData.nodes.length > 0) {
      // Update the graph when data changes
      fgRef.current.graphData(graphData);
    }
  }, [graphData.nodes.length, graphData.links.length]); // Depend only on the lengths to avoid infinite loops

  // Node color based on type
  const getNodeColor = (nodeType: string) => {
    switch (nodeType) {
      case 'bookmark':
        return '#a78bfa'; // Electric purple
      case 'screenshot':
        return '#22d3ee'; // Cyan
      case 'note':
        return '#fb7185'; // Rose pink
      case 'highlight':
        return '#34d399'; // Green
      case 'file':
        return '#fbbf24'; // Yellow
      default:
        return '#cbd5e1'; // Gray
    }
  };

  // Node size based on number of connections
  const getNodeSize = (nodeId: string) => {
    const connections = graphData.links.filter( // Changed from 'edges' to 'links'
      edge => edge.source === nodeId || edge.target === nodeId
    ).length;
    return Math.max(8, 5 + connections * 2);
  };

  // Handle node hover
  const handleNodeHover = (node: GraphNode | null) => {
    setHoverNode(node);
    if (fgRef.current) {
      // Update node styling on hover
      fgRef.current.nodeAutoColorBy('id');
    }
  };

  // Handle node click
  const handleNodeClick = (node: GraphNode) => {
    setSelectedNode(node);
  };

  // Zoom controls
  const handleZoomIn = () => {
    if (fgRef.current) {
      const currentZoom = fgRef.current.zoom();
      fgRef.current.zoom(currentZoom * 1.2).zoomToFit(400);
    }
  };

  const handleZoomOut = () => {
    if (fgRef.current) {
      const currentZoom = fgRef.current.zoom();
      fgRef.current.zoom(currentZoom * 0.8).zoomToFit(400);
    }
  };

  const handleResetView = () => {
    if (fgRef.current) {
      fgRef.current.zoomToFit(400);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-6 h-6 text-accent-primary" />
          <h1 className="text-2xl font-bold">Knowledge Graph</h1>
        </div>
        <p className="text-text-secondary">
          Visual representation of connections between your knowledge captures
        </p>
      </motion.div>

      <div className="flex gap-4 mb-6">
        <button className="btn-secondary flex items-center gap-2">
          <Filter className="w-4 h-4" />
          Filter
        </button>
        <button className="btn-secondary flex items-center gap-2">
          <Settings className="w-4 h-4" />
          Customize
        </button>
      </div>

      <div className="flex gap-6">
        {/* Main Graph Visualization */}
        <div className="flex-1 h-[600px] bg-neural-night-depth-2 rounded-xl border border-neural-night-depth-3 overflow-hidden relative">
          {isLoading ? (
            <div className="w-full h-full flex items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent-primary"></div>
            </div>
          ) : (
            <ForceGraph2D
              ref={fgRef}
              graphData={graphData} // This now matches the expected structure
              backgroundColor="#0a0612"
              nodeLabel={(node: any) => `<div style="color: white">${(node as GraphNode).title}</div>`}
              nodeAutoColorBy="type"
              nodeColor={(node: any) => getNodeColor((node as GraphNode).type)}
              nodeVal={(node: any) => getNodeSize((node as GraphNode).id)}
              nodeRelSize={8}
              linkColor={() => 'rgba(34, 211, 238, 0.5)'} // Cyan color for links
              linkWidth={(link: any) => {
                const similarity = (link as GraphLink).similarity || 0.5; // Updated type reference
                return Math.max(1, similarity * 3);
              }}
              linkDirectionalArrowLength={3}
              linkDirectionalArrowRelPos={1}
              linkCurvature={0.15}
              onNodeHover={handleNodeHover}
              onNodeClick={handleNodeClick}
              onEngineStop={() => {
                if (fgRef.current) {
                  fgRef.current.zoomToFit(400);
                }
              }}
              cooldownTicks={100}
              onZoom={(e: any) => setZoomLevel(e.k)}
            />
          )}

          {/* Controls overlay */}
          <div className="absolute top-4 right-4 flex flex-col gap-2">
            <button 
              onClick={handleZoomIn}
              className="p-2 bg-neural-night-depth-2 rounded-lg border border-neural-night-depth-3 hover:bg-accent-primary/10 hover:text-accent-primary transition-colors"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button 
              onClick={handleZoomOut}
              className="p-2 bg-neural-night-depth-2 rounded-lg border border-neural-night-depth-3 hover:bg-accent-primary/10 hover:text-accent-primary transition-colors"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button 
              onClick={handleResetView}
              className="p-2 bg-neural-night-depth-2 rounded-lg border border-neural-night-depth-3 hover:bg-accent-primary/10 hover:text-accent-primary transition-colors"
              aria-label="Reset view"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Zoom level indicator */}
          <div className="absolute bottom-4 right-4 bg-neural-night-depth-2/80 backdrop-blur-sm px-3 py-1 rounded-lg text-sm text-text-secondary">
            {Math.round(zoomLevel * 100)}%
          </div>
        </div>

        {/* Sidebar with node details */}
        <div className="w-80 bg-neural-night-depth-2 rounded-xl border border-neural-night-depth-3 p-6 h-[600px] overflow-y-auto">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5 text-accent-primary" />
            Node Details
          </h2>
          
          {selectedNode ? (
            <div>
              <h3 className="text-xl font-bold text-accent-primary mb-2">{selectedNode.title}</h3>
              <div className="mb-4">
                <span className="inline-block px-2 py-1 bg-accent-primary/20 text-accent-primary rounded text-xs">
                  {selectedNode.type}
                </span>
              </div>
              <p className="text-text-secondary text-sm mb-4">
                This node represents a knowledge capture of type <strong>{selectedNode.type}</strong>. 
                It is connected to {graphData.links.filter(edge => // Changed from 'edges' to 'links'
                  edge.source === selectedNode.id || edge.target === selectedNode.id
                ).length} other nodes in your knowledge graph.
              </p>
              
              <div className="mt-6">
                <h4 className="font-medium text-text-primary mb-2">Connected to:</h4>
                <ul className="space-y-2">
                  {graphData.links // Changed from 'edges' to 'links'
                    .filter(edge => edge.source === selectedNode.id || edge.target === selectedNode.id)
                    .map((edge, idx) => {
                      const connectedNodeId = edge.source === selectedNode.id ? edge.target : edge.source;
                      const connectedNode = graphData.nodes.find(n => n.id === connectedNodeId);
                      
                      if (!connectedNode) return null;
                      
                      return (
                        <li key={idx} className="flex items-center justify-between p-2 bg-neural-night-depth-3 rounded">
                          <span className="text-sm">{connectedNode.title}</span>
                          <span className="text-xs bg-accent-secondary/20 text-accent-secondary px-2 py-1 rounded">
                            {(edge.similarity * 100).toFixed(0)}%
                          </span>
                        </li>
                      );
                    })}
                </ul>
              </div>
            </div>
          ) : hoverNode ? (
            <div>
              <h3 className="text-lg font-bold text-accent-secondary mb-2">{hoverNode.title}</h3>
              <p className="text-text-secondary text-sm">
                Hovering over a node. Click to select and see details.
              </p>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <Brain className="w-12 h-12 text-text-muted mb-4" />
              <h3 className="text-lg font-medium text-text-primary mb-2">Explore Connections</h3>
              <p className="text-text-secondary text-sm">
                Click on any node in the graph to view its details and connections.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Info Panel */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6"
      >
        <div className="card p-6">
          <h3 className="font-semibold text-text-primary mb-2">How it Works</h3>
          <p className="text-text-secondary text-sm">
            Your captures are analyzed using AI to understand their meaning. Similar captures are connected based on semantic similarity.
          </p>
        </div>
        <div className="card p-6">
          <h3 className="font-semibold text-text-primary mb-2">Connection Strength</h3>
          <p className="text-text-secondary text-sm">
            Thicker lines represent stronger connections (higher similarity scores) between related concepts.
          </p>
        </div>
        <div className="card p-6">
          <h3 className="font-semibold text-text-primary mb-2">Interactive Exploration</h3>
          <p className="text-text-secondary text-sm">
            Click and drag nodes, zoom in/out, and explore how ideas connect across your knowledge base.
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default KnowledgeGraph;