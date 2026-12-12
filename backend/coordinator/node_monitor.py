
from coordinator.coordinator import NODES, NODE_STATUS


def get_node_status():
    status = {}

    for node_name, node_path in NODES.items():
        is_online = NODE_STATUS[node_name] and node_path.exists()

        status[node_name] = {
            "status": "ONLINE" if is_online else "OFFLINE",
            "storage_path": str(node_path)
        }

    return status


def get_healthy_nodes():
    healthy_nodes = []

    for node_name, node_path in NODES.items():
        if NODE_STATUS[node_name] and node_path.exists():
            healthy_nodes.append(node_name)

    return healthy_nodes
