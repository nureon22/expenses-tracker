import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexyLabel } from './label';

describe('Label', () => {
  let component: FlexyLabel;
  let fixture: ComponentFixture<FlexyLabel>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlexyLabel],
    }).compileComponents();

    fixture = TestBed.createComponent(FlexyLabel);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
