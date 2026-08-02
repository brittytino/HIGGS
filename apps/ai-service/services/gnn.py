try:
    import torch
    import torch.nn as nn
    import torch.nn.functional as F
except ImportError:
    torch = None
    nn = object
    F = None
import logging
import math

logger = logging.getLogger("higgs.gnn")

class SimpleGraphSAGE(nn.Module):
    """
    A basic GraphSAGE-style message passing layer in vanilla PyTorch.
    (Avoiding heavy torch_geometric dependency for Phase 2 development loop).
    """
    def __init__(self, in_channels: int, out_channels: int):
        super().__init__()
        self.lin_l = nn.Linear(in_channels, out_channels)
        self.lin_r = nn.Linear(in_channels, out_channels)

    def forward(self, x: torch.Tensor, edge_index: torch.Tensor) -> torch.Tensor:
        # x: [num_nodes, in_channels]
        # edge_index: [2, num_edges]
        
        # 1. Message Passing (Mean aggregation)
        num_nodes = x.size(0)
        out = torch.zeros(num_nodes, x.size(1), device=x.device)
        counts = torch.zeros(num_nodes, 1, device=x.device)
        
        if edge_index.size(1) > 0:
            src, dst = edge_index[0], edge_index[1]
            
            # Aggregate messages from neighbors (src -> dst)
            messages = x[src]
            out.scatter_add_(0, dst.unsqueeze(1).expand(-1, x.size(1)), messages)
            counts.scatter_add_(0, dst.unsqueeze(1), torch.ones_like(dst.unsqueeze(1), dtype=torch.float))
            
            # Average
            counts = counts.clamp(min=1)
            out = out / counts
            
        # 2. Update node embeddings
        h = self.lin_l(x) + self.lin_r(out)
        return F.relu(h)

class CompetencyGNN(nn.Module):
    """
    Multi-layer GNN for propagating confidence from Evidence -> Skills -> Competencies.
    """
    def __init__(self, hidden_dim: int = 64):
        super().__init__()
        # Simplified feature dimension
        self.feature_dim = 16 
        
        # Layers
        self.conv1 = SimpleGraphSAGE(self.feature_dim, hidden_dim)
        self.conv2 = SimpleGraphSAGE(hidden_dim, hidden_dim)
        self.scorer = nn.Linear(hidden_dim, 1)

    def forward(self, node_features: torch.Tensor, edge_index: torch.Tensor) -> torch.Tensor:
        # Pass 1
        x = self.conv1(node_features, edge_index)
        x = F.dropout(x, p=0.2, training=self.training)
        
        # Pass 2
        x = self.conv2(x, edge_index)
        
        # Score prediction (0-1 range via Sigmoid)
        scores = torch.sigmoid(self.scorer(x))
        return scores
