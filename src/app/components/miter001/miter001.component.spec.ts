import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Miter001Component } from './miter001.component';

describe('Miter001Component', () => {
  let component: Miter001Component;
  let fixture: ComponentFixture<Miter001Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Miter001Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Miter001Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
