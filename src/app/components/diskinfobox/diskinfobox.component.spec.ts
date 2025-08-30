import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiskinfoboxComponent } from './diskinfobox.component';

describe('DiskinfoboxComponent', () => {
  let component: DiskinfoboxComponent;
  let fixture: ComponentFixture<DiskinfoboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiskinfoboxComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DiskinfoboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
