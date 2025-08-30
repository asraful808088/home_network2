import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoadingBannerComponent } from './loading-banner.component';

describe('LoadingBannerComponent', () => {
  let component: LoadingBannerComponent;
  let fixture: ComponentFixture<LoadingBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoadingBannerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LoadingBannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
