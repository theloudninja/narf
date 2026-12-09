import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VendorNewFormComponent } from './vendor-new-form.component';

describe('VendorNewFormComponent', () => {
  let component: VendorNewFormComponent;
  let fixture: ComponentFixture<VendorNewFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ VendorNewFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VendorNewFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
