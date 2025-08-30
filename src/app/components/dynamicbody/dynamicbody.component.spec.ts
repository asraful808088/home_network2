import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DynamicbodyComponent } from './dynamicbody.component';

describe('DynamicbodyComponent', () => {
  let component: DynamicbodyComponent;
  let fixture: ComponentFixture<DynamicbodyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DynamicbodyComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DynamicbodyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
