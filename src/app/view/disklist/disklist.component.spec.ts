import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisklistComponent } from './disklist.component';

describe('DisklistComponent', () => {
  let component: DisklistComponent;
  let fixture: ComponentFixture<DisklistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DisklistComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DisklistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
