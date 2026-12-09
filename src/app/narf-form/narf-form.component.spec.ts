import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NarfFormComponent } from './narf-form.component';

describe('NarfFormComponent', () => {
  let component: NarfFormComponent;
  let fixture: ComponentFixture<NarfFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ NarfFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NarfFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
