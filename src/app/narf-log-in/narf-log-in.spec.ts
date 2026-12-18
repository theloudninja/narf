import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NarfLogIn } from './narf-log-in';

describe('NarfLogIn', () => {
  let component: NarfLogIn;
  let fixture: ComponentFixture<NarfLogIn>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NarfLogIn]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NarfLogIn);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
