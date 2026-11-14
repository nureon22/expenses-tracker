import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexyOption } from './option';

describe('Option', () => {
  let component: FlexyOption;
  let fixture: ComponentFixture<FlexyOption>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlexyOption],
    }).compileComponents();

    fixture = TestBed.createComponent(FlexyOption);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
