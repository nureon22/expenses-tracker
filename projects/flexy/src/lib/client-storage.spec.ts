import { TestBed } from '@angular/core/testing';
import { ClientStorage } from './client-storage';

describe('ClientStorage', () => {
  let service: ClientStorage;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ClientStorage);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
