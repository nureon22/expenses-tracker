import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexyIcon } from './icon';

describe('Icon', () => {
  let component: FlexyIcon;
  let fixture: ComponentFixture<FlexyIcon>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlexyIcon],
    }).compileComponents();

    fixture = TestBed.createComponent(FlexyIcon);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
