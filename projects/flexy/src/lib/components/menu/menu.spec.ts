import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FlexyMenu } from './menu';

describe('Menu', () => {
  let component: FlexyMenu;
  let fixture: ComponentFixture<FlexyMenu>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FlexyMenu],
    }).compileComponents();

    fixture = TestBed.createComponent(FlexyMenu);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
