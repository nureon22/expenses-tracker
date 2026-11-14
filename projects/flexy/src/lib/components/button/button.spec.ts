import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexyButton } from './button';

describe('Button', () => {
  let component: FlexyButton;
  let fixture: ComponentFixture<FlexyButton>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlexyButton],
    }).compileComponents();

    fixture = TestBed.createComponent(FlexyButton);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
