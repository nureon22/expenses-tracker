import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexyOverlay } from './overlay';

describe('Overlay', () => {
  let component: FlexyOverlay;
  let fixture: ComponentFixture<FlexyOverlay>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlexyOverlay],
    }).compileComponents();

    fixture = TestBed.createComponent(FlexyOverlay);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
