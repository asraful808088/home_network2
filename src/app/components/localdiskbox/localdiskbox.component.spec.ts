import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocaldiskboxComponent } from './localdiskbox.component';

describe('LocaldiskboxComponent', () => {
  let component: LocaldiskboxComponent;
  let fixture: ComponentFixture<LocaldiskboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocaldiskboxComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LocaldiskboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
