import { Component, ElementRef, ViewChild, AfterViewInit, HostListener, OnDestroy, Input } from '@angular/core';
import { Network, DataSet, Node, Edge, IdType } from 'vis-network/standalone';

type Graph = { nodes: DataSet<Node>, edges: DataSet<Edge> };

@Component({
  selector: 'app-vis-network',
  templateUrl: './vis-network.component.html',
  styleUrl: './vis-network.component.scss'
})
export class VisNetworkComponent implements AfterViewInit, OnDestroy {
  @Input() graphDump!: string;

  @ViewChild('graphContainer', { static: true }) graphContainer!: ElementRef;

  private network!: Network;
  private resizeTimeout: ReturnType<typeof setTimeout> | null = null;
  private visibilityTimeout: ReturnType<typeof setTimeout> | null = null;
  private observer!: IntersectionObserver;
  private nodeIds: IdType[] = [];

  ngAfterViewInit(): void {
    this.observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          if (this.visibilityTimeout) clearTimeout(this.visibilityTimeout);
          this.visibilityTimeout = setTimeout(() => this.recreateGraph(), 100);
        }
      });
    }, { threshold: 0.1 });

    this.observer.observe(this.graphContainer.nativeElement);
  }

  ngOnDestroy(): void {
    this.observer.disconnect();
    if (this.network) {
      this.network.destroy();
    }
  }

  private getGraph(graphDump: string): Graph {
    // TODO: Get graphDump file and extract nodes and edges

    console.log(`[MOCKUP] GET ${graphDump}`)

    const nodes = new DataSet<Node>([
      { id: 1, label: 'IfcProject' }, { id: 2, label: 'IfcSite' }, { id: 3, label: 'IfcBuilding' }, { id: 4, label: 'IfcStorey 1' }, { id: 5, label: 'IfcSpace 1' }, { id: 6, label: 'Wall 1' }, { id: 7, label: 'Wall 2' }, { id: 8, label: 'Wall 3' }, { id: 9, label: 'Wall 4' }, { id: 10, label: 'Door 1' }, { id: 11, label: 'IfcSpace 2' }, { id: 12, label: 'Wall 5' }, { id: 13, label: 'Wall 6' }, { id: 14, label: 'Wall 7' }, { id: 15, label: 'IfcStorey 2' }, { id: 16, label: 'IfcSpace 3' }, { id: 17, label: 'Wall 8' }, { id: 18, label: 'Wall 9' }, { id: 19, label: 'Wall 10' }, { id: 20, label: 'Wall 11' }, { id: 21, label: 'Door 2' }
    ]);

    const edges = new DataSet<Edge>([
      { from: 1, to: 2, arrows: 'to', label: 'contains' }, { from: 2, to: 3, arrows: 'to', label: 'contains' }, { from: 3, to: 4, arrows: 'to', label: 'contains' }, { from: 3, to: 15, arrows: 'to', label: 'contains' }, { from: 4, to: 5, arrows: 'to', label: 'contains' }, { from: 4, to: 11, arrows: 'to', label: 'contains' }, { from: 5, to: 6, arrows: 'to', label: 'bounded by' }, { from: 5, to: 7, arrows: 'to', label: 'bounded by' }, { from: 5, to: 8, arrows: 'to', label: 'bounded by' }, { from: 5, to: 9, arrows: 'to', label: 'bounded by' }, { from: 6, to: 10, arrows: 'to', label: 'has opening' }, { from: 11, to: 6, arrows: 'to', label: 'bounded by' }, { from: 11, to: 12, arrows: 'to', label: 'bounded by' }, { from: 11, to: 13, arrows: 'to', label: 'bounded by' }, { from: 11, to: 14, arrows: 'to', label: 'bounded by' }, { from: 15, to: 16, arrows: 'to', label: 'contains' }, { from: 16, to: 17, arrows: 'to', label: 'bounded by' }, { from: 16, to: 18, arrows: 'to', label: 'bounded by' }, { from: 16, to: 19, arrows: 'to', label: 'bounded by' }, { from: 16, to: 20, arrows: 'to', label: 'bounded by' }, { from: 17, to: 21, arrows: 'to', label: 'has opening' }
    ]);

    return { nodes, edges };
  }

  private initGraph(): void {
    const graph = this.getGraph(this.graphDump);
    this.nodeIds = graph.nodes.getIds();

    const options = {
      autoResize: false,
      width: '100%',
      height: '100%',
      layout: {
        hierarchical: {
          enabled: true,
          direction: 'UD',
          sortMethod: 'directed',
          levelSeparation: 100,
          nodeSpacing: 150
        }
      }
    };

    this.network = new Network(this.graphContainer.nativeElement, graph, options);

    this.network.once('stabilizationIterationsDone', () => {
      this.network.fit({ nodes: this.nodeIds, animation: false });
    });
  }

  private recreateGraph(): void {
    if (this.network) {
      this.network.destroy();
    }
    this.initGraph();
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.resizeTimeout) clearTimeout(this.resizeTimeout);
    this.resizeTimeout = setTimeout(() => this.recreateGraph(), 250);
  }
}
