import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FileWithExtComponent } from './file-with-ext.component';

describe('FileWithExtComponent', () => {
  let component: FileWithExtComponent;
  let fixture: ComponentFixture<FileWithExtComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileWithExtComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FileWithExtComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
