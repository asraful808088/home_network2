import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileinfoboxComponent } from './fileinfobox.component';

describe('FileinfoboxComponent', () => {
  let component: FileinfoboxComponent;
  let fixture: ComponentFixture<FileinfoboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileinfoboxComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FileinfoboxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
