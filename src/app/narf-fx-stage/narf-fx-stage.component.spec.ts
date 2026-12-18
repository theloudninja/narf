import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewDetailSectionComponent } from './view-data';

describe('ViewDetailSectionComponent', () => {
  let component: ViewDetailSectionComponent;
  let fixture: ComponentFixture<ViewDetailSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ViewDetailSectionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewDetailSectionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
