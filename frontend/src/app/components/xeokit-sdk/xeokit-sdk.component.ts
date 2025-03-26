import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, Input, OnInit, OnDestroy, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Viewer, WebIFCLoaderPlugin, NavCubePlugin } from '@xeokit/xeokit-sdk';
import { firstValueFrom } from 'rxjs';
import * as WebIFC from 'web-ifc';

@Component({
  selector: 'app-xeokit-sdk',
  imports: [],
  templateUrl: './xeokit-sdk.component.html',
  styleUrl: './xeokit-sdk.component.scss'
})
export class XeokitSdkComponent implements OnInit, OnDestroy {
  @Input() model!: string;

  @ViewChild('viewerCanvas', { static: true }) viewerCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('viewerNavCubeCanvas', { static: true }) viewerNavCubeCanvas!: ElementRef<HTMLCanvasElement>;

  private viewer!: Viewer;

  constructor(
    private route: ActivatedRoute,
    private http: HttpClient,
  ) { }

  ngOnInit(): void {
    if (this.model) {
      this.initializeViewer(this.model);
    }
  }

  ngOnDestroy(): void {
    if (this.viewer) {
      this.viewer.destroy();
    }
  }

  private async fetchIfcArrayBuffer(url: string): Promise<ArrayBuffer> {
    const blob = await firstValueFrom(
      this.http.get(url, {
        responseType: 'blob',
        withCredentials: true
      })
    );
    return await blob.arrayBuffer();
  }

  private async initializeViewer(model: string): Promise<void> {
    this.viewer = new Viewer({
      canvasId: this.viewerCanvas.nativeElement.id,
      transparent: true
    });

    this.viewer.camera.eye = [-3.933, 2.855, 27.018];
    this.viewer.camera.look = [4.400, 3.724, 8.899];
    this.viewer.camera.up = [-0.018, 0.999, 0.039];

    new NavCubePlugin(this.viewer, {
      canvasId: this.viewerNavCubeCanvas.nativeElement.id,
      visible: true
    });

    const IfcAPI = new WebIFC.IfcAPI();
    IfcAPI.SetWasmPath("./assets/web-ifc/");

    IfcAPI.Init().then(async () => {
      const ifcLoader = new WebIFCLoaderPlugin(this.viewer, { WebIFC, IfcAPI });

      const arrayBuffer = await this.fetchIfcArrayBuffer(model);

      const sceneModel = ifcLoader.load({
        id: "myModel",
        ifc: arrayBuffer,
        loadMetadata: true,
        excludeTypes: ["IfcSpace"],
        edges: true
      });

      sceneModel.on("loaded", () => { this.viewer.cameraFlight.jumpTo(sceneModel); });
    });
  };
}
