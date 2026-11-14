import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexySelect } from './select';

describe('Select', () => {
  let component: FlexySelect;
  let fixture: ComponentFixture<FlexySelect>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlexySelect],
    }).compileComponents();

    fixture = TestBed.createComponent(FlexySelect);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
