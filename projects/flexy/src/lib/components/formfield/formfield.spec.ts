import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexyFormfield } from './formfield';

describe('FormField', () => {
  let component: FlexyFormfield;
  let fixture: ComponentFixture<FlexyFormfield>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlexyFormfield],
    }).compileComponents();

    fixture = TestBed.createComponent(FlexyFormfield);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
