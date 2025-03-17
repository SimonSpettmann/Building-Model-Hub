import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {Viewer, WebIFCLoaderPlugin, NavCubePlugin } from '@xeokit/xeokit-sdk';
import * as WebIFC from 'web-ifc';

@Component({
  selector: 'app-xeokit-sdk',
  imports: [],
  templateUrl: './xeokit-sdk.component.html',
  styleUrl: './xeokit-sdk.component.scss'
})
export class XeokitSdkComponent implements OnInit {
  @Input() model!: string;

  @ViewChild('viewerCanvas', { static: true }) viewerCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('viewerNavCubeCanvas', { static: true }) viewerNavCubeCanvas!: ElementRef<HTMLCanvasElement>;

  private viewer!: Viewer;

  constructor(private route: ActivatedRoute) { }

  ngOnInit(): void {
    if (this.model) {
      this.initializeViewer(this.model);
    }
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
    IfcAPI.SetWasmPath("https://cdn.jsdelivr.net/npm/web-ifc@0.0.66/");

    IfcAPI.Init().then(() => {
      const ifcLoader = new WebIFCLoaderPlugin(this.viewer, {WebIFC, IfcAPI});

      const sceneModel = ifcLoader.load({
        id: "myModel",
        src: model,
        loadMetadata: true,
        excludeTypes: ["IfcSpace"],
        edges: true
      });

      sceneModel.on("loaded", () => { this.viewer.cameraFlight.jumpTo(sceneModel); });
    });
  }
}
