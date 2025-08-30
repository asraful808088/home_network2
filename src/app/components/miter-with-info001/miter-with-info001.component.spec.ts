import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiterWithInfo001Component } from './miter-with-info001.component';

describe('MiterWithInfo001Component', () => {
  let component: MiterWithInfo001Component;
  let fixture: ComponentFixture<MiterWithInfo001Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MiterWithInfo001Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MiterWithInfo001Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
