import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexyDatePicker } from './date-picker';

describe('DatePicker', () => {
  let component: FlexyDatePicker;
  let fixture: ComponentFixture<FlexyDatePicker>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlexyDatePicker],
    }).compileComponents();

    fixture = TestBed.createComponent(FlexyDatePicker);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
