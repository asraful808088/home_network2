import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiterComponent } from './miter.component';

describe('MiterComponent', () => {
  let component: MiterComponent;
  let fixture: ComponentFixture<MiterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MiterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MiterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
