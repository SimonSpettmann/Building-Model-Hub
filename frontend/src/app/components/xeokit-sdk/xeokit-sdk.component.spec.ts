import { ComponentFixture, TestBed } from '@angular/core/testing';

import { XeokitSdkComponent } from './xeokit-sdk.component';

describe('XeokitSdkComponent', () => {
  let component: XeokitSdkComponent;
  let fixture: ComponentFixture<XeokitSdkComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [XeokitSdkComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(XeokitSdkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
