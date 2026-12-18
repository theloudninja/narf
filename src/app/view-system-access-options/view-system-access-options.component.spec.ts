import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewSystemAccessOptionsComponent } from './view-system-access-options.component';

describe('ViewSystemAccessOptionsComponent', () => {
  let component: ViewSystemAccessOptionsComponent;
  let fixture: ComponentFixture<ViewSystemAccessOptionsComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViewSystemAccessOptionsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewSystemAccessOptionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
