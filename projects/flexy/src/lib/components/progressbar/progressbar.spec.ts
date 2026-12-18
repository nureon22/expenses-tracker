import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexyProgressbar } from './progressbar';

describe('FlexyProgressbar', () => {
  let component: FlexyProgressbar;
  let fixture: ComponentFixture<FlexyProgressbar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlexyProgressbar],
    }).compileComponents();

    fixture = TestBed.createComponent(FlexyProgressbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
